import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, adminProcedure, adminReadProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  createConsultationBooking, getConsultationBookings,
  createProposalRequest, deleteProposalRequest, getProposalRequests,
  createEventRegistration, getEventRegistrations,
  createContactSubmission, getContactSubmissions,
  createSponsorshipEnquiry, getSponsorshipEnquiries,
  createHostEventEnquiry, getHostEventEnquiries,
  createJobApplication, getJobApplications,
  createNewsletterSubscription, getNewsletterSubscriptions,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { sdk } from "./_core/sdk";
import { TRPCError } from "@trpc/server";
import {
  createWebsiteContent,
  deleteWebsiteContent,
  listWebsiteContent,
  updateWebsiteContent,
} from "./_core/contentStore";
import { storagePut } from "./storage";
import { enforcePublicSubmissionGuards } from "./_core/security";
import {
  createSubAdmin,
  deleteSubAdmin,
  getMasterSecurityInfo,
  listAdminActivity,
  listSubAdmins,
  logAdminActivity,
  loginMasterAdmin,
  loginSubAdmin,
  recoverMasterPassword,
  updateMasterCredentials,
} from "./_core/adminAccess";

const contentTypeSchema = z.enum(["update", "campaign", "event"]);
const localLoginModeSchema = z.enum(["master", "sub_admin"]);
const websiteContentInput = z.object({
  type: contentTypeSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  body: z.string().min(1),
  category: z.string().min(1),
  imageUrl: z.string().nullable().default(null),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  eventDate: z.string().nullable().default(null),
  eventTime: z.string().nullable().default(null),
  location: z.string().nullable().default(null),
  venue: z.string().nullable().default(null),
});

function getAdminActor(user: { email: string | null; role: string }) {
  return {
    actorEmail: user.email || "unknown-admin@gis.local",
    actorRole: user.role === "sub_admin" ? "sub_admin" : "admin",
  } as const;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    localLogin: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(1),
        mode: localLoginModeSchema.default("master"),
      }))
      .mutation(async ({ ctx, input }) => {
        let loginResult;
        try {
          loginResult =
            input.mode === "sub_admin"
              ? await loginSubAdmin({ email: input.email, password: input.password })
              : await loginMasterAdmin({ email: input.email, password: input.password });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Invalid email or password";
          if (message.includes("configured") || message.includes("required")) {
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message });
          }
          throw new TRPCError({ code: "UNAUTHORIZED", message });
        }

        const sessionToken = await sdk.createSessionToken(loginResult.openId, {
          name: loginResult.name,
        });

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, cookieOptions);

        if (input.mode === "master") {
          await logAdminActivity({
            actorEmail: loginResult.email,
            actorRole: "admin",
            action: "master_login",
            details: "Master admin login successful",
          });
        } else {
          await logAdminActivity({
            actorEmail: loginResult.email,
            actorRole: "sub_admin",
            action: "sub_admin_login",
            details: "Sub-admin login successful",
          });
        }

        return { success: true } as const;
      }),
    getMasterSecurityInfo: adminProcedure.query(async ({ ctx }) => {
      const info = await getMasterSecurityInfo();
      await logAdminActivity({
        ...getAdminActor({ email: ctx.user.email, role: "admin" }),
        action: "view_master_security",
        details: "Viewed master credential settings",
      });
      return info;
    }),
    updateMasterCredentials: adminProcedure
      .input(
        z.object({
          currentPassword: z.string().min(1),
          newEmail: z.string().email().optional(),
          newPassword: z.string().min(8).optional(),
          newRecoveryKey: z.string().min(8).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!input.newEmail && !input.newPassword && !input.newRecoveryKey) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Provide at least one value to update",
          });
        }

        let updated;
        try {
          updated = await updateMasterCredentials(input);
        } catch (error) {
          const message = error instanceof Error ? error.message : "Failed to update credentials";
          throw new TRPCError({ code: "BAD_REQUEST", message });
        }

        const sessionToken = await sdk.createSessionToken(`local-admin:${updated.email}`, {
          name: "Master Admin",
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, cookieOptions);

        await logAdminActivity({
          ...getAdminActor({ email: ctx.user.email, role: "admin" }),
          action: "update_master_credentials",
          details: `Updated master credentials${input.newEmail ? ` to ${updated.email}` : ""}`,
        });

        return updated;
      }),
    recoverMasterPassword: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          recoveryKey: z.string().min(1),
          newPassword: z.string().min(8),
        })
      )
      .mutation(async ({ input }) => {
        try {
          await recoverMasterPassword(input);
          return { success: true } as const;
        } catch {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid recovery details",
          });
        }
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  admin: router({
    subAdmins: router({
      list: adminProcedure.query(async ({ ctx }) => {
        await logAdminActivity({
          ...getAdminActor({ email: ctx.user.email, role: "admin" }),
          action: "list_sub_admins",
          details: "Viewed sub-admin accounts",
        });
        return await listSubAdmins();
      }),
      create: adminProcedure
        .input(
          z.object({
            fullName: z.string().min(2),
            email: z.string().email(),
            password: z.string().min(8),
          })
        )
        .mutation(async ({ ctx, input }) => {
          try {
            const creatorEmail = ctx.user.email || "master-admin@gis.local";
            await createSubAdmin({
              ...input,
              createdBy: creatorEmail,
            });
            await logAdminActivity({
              ...getAdminActor({ email: creatorEmail, role: "admin" }),
              action: "create_sub_admin",
              details: `Created sub-admin account ${input.email.toLowerCase().trim()}`,
            });
            return { success: true } as const;
          } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to create sub-admin";
            throw new TRPCError({ code: "BAD_REQUEST", message });
          }
        }),
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ ctx, input }) => {
          try {
            await deleteSubAdmin({ id: input.id });
            await logAdminActivity({
              ...getAdminActor({ email: ctx.user.email, role: "admin" }),
              action: "delete_sub_admin",
              details: `Deleted sub-admin account #${input.id}`,
            });
            return { success: true } as const;
          } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to delete sub-admin";
            throw new TRPCError({ code: "BAD_REQUEST", message });
          }
        }),
    }),
    activity: router({
      list: adminProcedure
        .input(z.object({ limit: z.number().default(100), offset: z.number().default(0) }))
        .query(async ({ ctx, input }) => {
          await logAdminActivity({
            ...getAdminActor({ email: ctx.user.email, role: "admin" }),
            action: "view_activity_log",
            details: "Viewed admin activity history",
          });
          return await listAdminActivity(input.limit, input.offset);
        }),
    }),
  }),

  // ─── Consultation Bookings ────────────────────────────────────────────────────
  consultations: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        organisation: z.string().optional(),
        serviceInterest: z.string().optional(),
        preferredDate: z.string().optional(),
        message: z.string().optional(),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "consultations.create", captchaToken);
        await createConsultationBooking(payload);
        await notifyOwner({
          title: "New Consultation Booking",
          content: `${input.fullName} (${input.email}) requested a consultation for ${input.serviceInterest || "unspecified service"}.`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_consultations",
          details: "Viewed consultation bookings",
        });
        return getConsultationBookings(input.limit, input.offset);
      }),
  }),

  // ─── Proposal Requests ────────────────────────────────────────────────────────
  proposals: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        organisation: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        serviceInterest: z.string().min(1),
        description: z.string().min(1),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "proposals.create", captchaToken);
        await createProposalRequest(payload);
        await notifyOwner({
          title: "New Proposal Request",
          content: `${input.fullName} from ${input.organisation} requested a proposal for ${input.serviceInterest}.`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_proposals",
          details: "Viewed proposal requests",
        });
        return getProposalRequests(input.limit, input.offset);
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteProposalRequest(input.id);
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "delete_proposal",
          details: `Deleted proposal #${input.id}`,
        });
        return { success: true } as const;
      }),
  }),

  // ─── Event Registrations ──────────────────────────────────────────────────────
  eventRegistrations: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        organisation: z.string().optional(),
        eventName: z.string().min(1),
        ticketType: z.string().optional(),
        dietaryRequirements: z.string().optional(),
        specialRequests: z.string().optional(),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "eventRegistrations.create", captchaToken);
        await createEventRegistration(payload);
        await notifyOwner({
          title: "New Event Registration",
          content: `${input.fullName} registered for ${input.eventName}.`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_event_registrations",
          details: "Viewed event registrations",
        });
        return getEventRegistrations(input.limit, input.offset);
      }),
  }),

  // ─── Contact Submissions ──────────────────────────────────────────────────────
  contact: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        organisation: z.string().optional(),
        enquiryType: z.string().min(1),
        subject: z.string().min(1),
        message: z.string().min(1),
        hearAboutUs: z.string().optional(),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "contact.create", captchaToken);
        await createContactSubmission(payload);
        await notifyOwner({
          title: "New Contact Form Submission",
          content: `${input.fullName} (${input.email}) submitted a contact form: ${input.subject}`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_contact_submissions",
          details: "Viewed contact submissions",
        });
        return getContactSubmissions(input.limit, input.offset);
      }),
  }),

  // ─── Sponsorship Enquiries ────────────────────────────────────────────────────
  sponsorships: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        organisation: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        sponsorshipTier: z.string().optional(),
        eventInterest: z.string().optional(),
        objective: z.string().optional(),
        additionalInfo: z.string().optional(),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "sponsorships.create", captchaToken);
        await createSponsorshipEnquiry(payload);
        await notifyOwner({
          title: "New Sponsorship Enquiry",
          content: `${input.fullName} from ${input.organisation} is interested in sponsorship (${input.sponsorshipTier || "tier unspecified"}).`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_sponsorship_enquiries",
          details: "Viewed sponsorship enquiries",
        });
        return getSponsorshipEnquiries(input.limit, input.offset);
      }),
  }),

  // ─── Host Event Enquiries ─────────────────────────────────────────────────────
  hostEvent: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        organisation: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        eventType: z.string().min(1),
        expectedAttendees: z.string().optional(),
        preferredDate: z.string().optional(),
        budgetRange: z.string().optional(),
        additionalDetails: z.string().optional(),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "hostEvent.create", captchaToken);
        await createHostEventEnquiry(payload);
        await notifyOwner({
          title: "New Event Hosting Enquiry",
          content: `${input.fullName} from ${input.organisation} wants to host a ${input.eventType} event.`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_host_event_enquiries",
          details: "Viewed host event enquiries",
        });
        return getHostEventEnquiries(input.limit, input.offset);
      }),
  }),

  // ─── Job Applications ─────────────────────────────────────────────────────────
  careers: router({
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        position: z.string().min(1),
        experience: z.string().optional(),
        coverLetter: z.string().optional(),
        cvUrl: z.string().optional(),
        linkedinProfile: z.string().optional(),
        captchaToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { captchaToken, ...payload } = input;
        await enforcePublicSubmissionGuards(ctx.req, "careers.create", captchaToken);
        await createJobApplication(payload);
        await notifyOwner({
          title: "New Job Application",
          content: `${input.fullName} applied for the ${input.position} position.`,
        });
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_job_applications",
          details: "Viewed job applications",
        });
        return getJobApplications(input.limit, input.offset);
      }),
  }),

  // ─── Newsletter Subscriptions ──────────────────────────────────────────────────
  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email(), captchaToken: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        await enforcePublicSubmissionGuards(ctx.req, "newsletter.subscribe", input.captchaToken);
        await createNewsletterSubscription(input.email);
        return { success: true };
      }),
    list: adminReadProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_newsletter_subscriptions",
          details: "Viewed newsletter subscribers",
        });
        return getNewsletterSubscriptions(input.limit, input.offset);
      }),
  }),

  content: router({
    publicList: publicProcedure
      .input(z.object({ type: contentTypeSchema.optional() }).optional())
      .query(async ({ input }) => {
        const type = input?.type;
        return listWebsiteContent(type, false);
      }),
    adminList: adminReadProcedure
      .input(z.object({ type: contentTypeSchema.optional() }).optional())
      .query(async ({ ctx, input }) => {
        const type = input?.type;
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "view_website_content",
          details: type ? `Viewed website content type: ${type}` : "Viewed website content list",
        });
        return listWebsiteContent(type, true);
      }),
    create: adminProcedure
      .input(websiteContentInput)
      .mutation(async ({ ctx, input }) => {
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "create_website_content",
          details: `Created content: ${input.title}`,
        });
        return createWebsiteContent(input);
      }),
    update: adminProcedure
      .input(websiteContentInput.extend({ id: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...rest } = input;
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "update_website_content",
          details: `Updated content #${id}: ${input.title}`,
        });
        return updateWebsiteContent({ id, ...rest });
      }),
    delete: adminProcedure
      .input(z.object({ id: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        await deleteWebsiteContent(input.id);
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "delete_website_content",
          details: `Deleted content #${input.id}`,
        });
        return { success: true } as const;
      }),
    uploadImage: adminProcedure
      .input(
        z.object({
          base64Data: z.string().min(1),
          mimeType: z.string().min(1),
          fileName: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const extension = input.mimeType.split("/")[1] || "bin";
        const safeName = (input.fileName || `content-${Date.now()}.${extension}`).replace(/[^a-zA-Z0-9._-]/g, "-");
        const base64Body = input.base64Data.includes(",")
          ? input.base64Data.split(",").pop() ?? ""
          : input.base64Data;
        const buffer = Buffer.from(base64Body, "base64");
        const { url } = await storagePut(`website-content/${Date.now()}-${safeName}`, buffer, input.mimeType);
        await logAdminActivity({
          ...getAdminActor(ctx.user),
          action: "upload_content_image",
          details: `Uploaded content image ${safeName}`,
        });
        return { url } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;

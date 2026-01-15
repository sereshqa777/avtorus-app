import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export type CarModelListItem = {
  id: string;
  brand: string;
  name: string;
  bodyType: string;
  basePrice: number;
  powerHp: number;
  drive: string;
  fuel: string;
  imageUrl?: string | null;
};

export type CarModelDetail = CarModelListItem & {
  trims: { id: string; name: string; priceDelta: number }[];
};

export type ConfiguratorOptions = {
  trimId: string;
  categories: Record<string, any[]>;
  incompatibilities: { optionAId: string; optionBId: string }[];
};

export type CalculateRequest = { modelId: string; trimId: string; optionIds: string[] };
export type CalculateResponse = { base: number; optionsSum: number; total: number; isValid: boolean; invalidPairs: any[] };

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      const m = document.cookie.match(/(?:^|; )csrf_token=([^;]+)/);
      if (m) headers.set("x-csrf-token", decodeURIComponent(m[1]));
      return headers;
    }
  }),
  tagTypes: ["Models", "Model", "Options", "AdminModels"],
  endpoints: (b) => ({
    getModels: b.query<{ items: CarModelListItem[]; total: number; page: number; pageSize: number }, any>({
      query: (params) => ({ url: "/api/v1/catalog/models", params }),
      providesTags: ["Models"]
    }),
    getModel: b.query<CarModelDetail, string>({
      query: (id) => `/api/v1/catalog/models/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Model", id }]
    }),
    getOptions: b.query<ConfiguratorOptions, string>({
      query: (trimId) => `/api/v1/configurator/${trimId}/options`,
      providesTags: (_r, _e, trimId) => [{ type: "Options", id: trimId }]
    }),
    calculate: b.mutation<CalculateResponse, CalculateRequest>({
      query: (body) => ({ url: "/api/v1/configurator/calculate", method: "POST", body })
    }),
    leadTestDrive: b.mutation<{ ok: boolean; leadId: string }, any>({
      query: (body) => ({ url: "/api/v1/leads/test-drive", method: "POST", body })
    }),
    creditCalc: b.mutation<any, any>({
      query: (body) => ({ url: "/api/v1/finance/credit-calc", method: "POST", body })
    }),
    // Staff auth
    staffLogin: b.mutation<{ ok: boolean; user: any }, { email: string; password: string }>({
      query: (body) => ({ url: "/api/v1/auth/login", method: "POST", body })
    }),
    staffMe: b.query<{ user: any }, void>({
      query: () => ({ url: "/api/v1/auth/me" })
    }),
    staffLogout: b.mutation<{ ok: boolean }, void>({
      query: () => ({ url: "/api/v1/auth/logout", method: "POST" })
    }),

    // Admin
    adminModels: b.query<{ items: any[] }, void>({
      query: () => ({ url: "/api/v1/admin/models" }),
      providesTags: ["AdminModels"]
    }),
    adminCreateModel: b.mutation<{ model: any }, any>({
      query: (body) => ({ url: "/api/v1/admin/models", method: "POST", body }),
      invalidatesTags: ["AdminModels"]
    }),
    adminUpdateModel: b.mutation<{ model: any }, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/api/v1/admin/models/${id}`, method: "PUT", body }),
      invalidatesTags: ["AdminModels", { type: "Model", id: "LIST" }]
    }),
    adminDeleteModel: b.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/api/v1/admin/models/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminModels"]
    }),

    adminTrimsByModel: b.query<{ items: any[] }, string>({
      query: (modelId) => ({ url: `/api/v1/admin/models/${modelId}/trims` })
    }),
    adminCreateTrim: b.mutation<{ trim: any }, { modelId: string; body: any }>({
      query: ({ modelId, body }) => ({ url: `/api/v1/admin/models/${modelId}/trims`, method: "POST", body })
    }),
    adminUpdateTrim: b.mutation<{ trim: any }, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/api/v1/admin/trims/${id}`, method: "PUT", body })
    }),
    adminDeleteTrim: b.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/api/v1/admin/trims/${id}`, method: "DELETE" })
    }),

    adminOptionsByTrim: b.query<{ items: any[] }, string>({
      query: (trimId) => ({ url: `/api/v1/admin/trims/${trimId}/options` })
    }),
    adminCreateOption: b.mutation<{ option: any }, { trimId: string; body: any }>({
      query: ({ trimId, body }) => ({ url: `/api/v1/admin/trims/${trimId}/options`, method: "POST", body })
    }),
    adminUpdateOption: b.mutation<{ option: any }, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/api/v1/admin/options/${id}`, method: "PUT", body })
    }),
    adminDeleteOption: b.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/api/v1/admin/options/${id}`, method: "DELETE" })
    }),

    adminIncompatibilities: b.query<{ items: any[] }, string>({
      query: (trimId) => ({ url: `/api/v1/admin/trims/${trimId}/incompatibilities` })
    }),
    adminCreateIncompatibility: b.mutation<{ item: any }, { trimId: string; body: any }>({
      query: ({ trimId, body }) => ({ url: `/api/v1/admin/trims/${trimId}/incompatibilities`, method: "POST", body })
    }),
    adminDeleteIncompatibility: b.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/api/v1/admin/incompatibilities/${id}`, method: "DELETE" })
    }),

    adminAudit: b.query<any, { page?: number; pageSize?: number } | void>({
      query: (params) => {
        const p = params ?? {};
        const qs = new URLSearchParams();
        if (p.page) qs.set("page", String(p.page));
        if (p.pageSize) qs.set("pageSize", String(p.pageSize));
        const s = qs.toString();
        return { url: `/api/v1/admin/audit${s ? `?${s}` : ""}` };
      }
    }),
  })
});

export const {
  useGetModelsQuery,
  useGetModelQuery,
  useGetOptionsQuery,
  useCalculateMutation,
  useLeadTestDriveMutation,
  useCreditCalcMutation,
  useStaffLoginMutation,
  useStaffMeQuery,
  useStaffLogoutMutation,
  useAdminModelsQuery,
  useAdminCreateModelMutation,
  useAdminUpdateModelMutation,
  useAdminDeleteModelMutation,
  useAdminTrimsByModelQuery,
  useAdminCreateTrimMutation,
  useAdminUpdateTrimMutation,
  useAdminDeleteTrimMutation,
  useAdminOptionsByTrimQuery,
  useAdminCreateOptionMutation,
  useAdminUpdateOptionMutation,
  useAdminDeleteOptionMutation,
  useAdminIncompatibilitiesQuery,
  useAdminCreateIncompatibilityMutation,
  useAdminDeleteIncompatibilityMutation,
  useAdminAuditQuery
} = api;

import { financeSlice } from "./../api/financeSlice";

export const assetApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    loadAssetData: builder.mutation({
      query: ({ doc }) => {
        const formData = new FormData();
        formData.append("file", doc);

        return {
          url: "/assets/upload",
          method: "POST",
          body: formData,
          credentials: "include" as const,
        };
      },
    }),
    createAssetItem: builder.mutation({
      query: (reqBody) => ({
        url: "/assets/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    editAssetItem: builder.mutation({
      query: ({ reqBody, id }) => ({
        url: `/assets/update?productId=${id}`,
        method: "PATCH",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchAssetItems: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        project_id,
      }) => ({
        url: `/assets/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchAssetItem: builder.query({
      query: ({ project_id, id }) => ({
        url: `/assets/one?id=${id}&project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    deleteAssetItem: builder.mutation({
      query: ({ id }) => ({
        url: `/assets/delete?id=${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useLoadAssetDataMutation,
  useCreateAssetItemMutation,
  useEditAssetItemMutation,
  useDeleteAssetItemMutation,
  useFetchAssetItemsQuery,
  useFetchAssetItemQuery,
} = assetApi;

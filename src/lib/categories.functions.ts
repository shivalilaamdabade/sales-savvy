import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const listCategories = createServerFn({ method: "GET" }).handler(
  async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .order("category_name");
    if (error) throw error;
    return { categories: data ?? [] };
  }
);

export const createCategory = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ categoryName: z.string().min(1).max(100) }).parse(data)
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .insert({ category_name: data.categoryName })
      .select()
      .single();
    if (error) throw error;
    return { category };
  });

export const updateCategory = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ id: z.string().uuid(), categoryName: z.string().min(1).max(100) }).parse(data)
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .update({ category_name: data.categoryName })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return { category };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("categories").delete().eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });

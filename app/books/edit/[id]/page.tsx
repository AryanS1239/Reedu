// reedu/app/books/edit/[id]/page.tsx
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import ListingForm from "@/components/ListingForm";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditPage({ params }: Props) {
  const { id } = await params;

  const { data: book } = await supabaseAdmin
    .from("books")
    .select("*")
    .eq("id", id)
    .single();

  return (
    <main style={{ padding: 24 }}>
      <ListingForm initialData={book} bookId={id} />
    </main>
  );
}

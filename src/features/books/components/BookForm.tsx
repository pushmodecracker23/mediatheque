import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/Field";
import { useCreateBook } from "../api/mutations";
import { type Book, type BookInput, BookInputSchema, GENRE_LABELS, GENRES } from "../api/schemas";

type BookFormProps = {
  onCreated: (book: Book) => void;
};

export function BookForm({ onCreated }: BookFormProps) {
  const createBook = useCreateBook();
  const genreId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema),
    defaultValues: { genre: "roman" },
  });

  async function onSubmit(input: BookInput) {
    try {
      // On attend la réponse : isSubmitting reste vrai pendant l'appel.
      const book = await createBook.mutateAsync(input);
      onCreated(book);
    } catch (error) {
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" });
      } else {
        setError("root", { message: "L'enregistrement a échoué, réessayez." });
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <Field label="Titre" {...register("title")} error={errors.title?.message} />
      <Field label="Auteur" {...register("author")} error={errors.author?.message} />
      <Field
        label="ISBN"
        inputMode="numeric"
        {...register("isbn")}
        error={errors.isbn?.message}
      />
      <Field
        label="Année"
        type="number"
        {...register("year", { valueAsNumber: true })}
        error={errors.year?.message}
      />
      <div className="grid gap-1.5">
        <label htmlFor={genreId} className="text-sm font-medium">
          Genre
        </label>
        <select
          id={genreId}
          aria-invalid={errors.genre ? true : undefined}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm dark:bg-input/30"
          {...register("genre")}
        >
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
        {errors.genre && <p className="text-destructive text-sm">{errors.genre.message}</p>}
      </div>
      {errors.root && (
        <p role="alert" className="text-destructive text-sm font-medium">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-fit">
        {isSubmitting ? "Enregistrement…" : "Ajouter au catalogue"}
      </Button>
    </form>
  );
}

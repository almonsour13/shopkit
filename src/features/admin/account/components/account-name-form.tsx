"use client";

import { useUpdateProfile } from "@/features/auth";
import {
    updateProfileSchema,
    type UpdateProfileInput,
} from "@/features/auth/schema";
import { FormAlert } from "@/shared/components/form-alert";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { errorMessage } from "@/shared/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

export default function AccountNameForm({ name }: { name: string }) {
    const updateProfile = useUpdateProfile();
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isDirty, isSubmitting },
    } = useForm<UpdateProfileInput>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: { name },
    });

    const onSubmit: SubmitHandler<UpdateProfileInput> = async (values) => {
        try {
            const user = await updateProfile.mutateAsync(values.name);
            reset({ name: user.name }); // the saved name becomes the new baseline
            toast.success("Display name updated.");
        } catch (error) {
            setError("root", { message: errorMessage(error) });
        }
    };

    return (
        <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >
            {errors.root && (
                <FormAlert
                    as="p"
                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                    {errors.root.message}
                </FormAlert>
            )}
            <Field>
                <FieldLabel htmlFor="displayName">Display name</FieldLabel>
                <Input
                    id="displayName"
                    autoComplete="name"
                    maxLength={100}
                    aria-invalid={Boolean(errors.name)}
                    {...register("name")}
                />
                <FieldError>{errors.name?.message}</FieldError>
            </Field>
            <Button
                type="submit"
                size="xl"
                disabled={!isDirty || isSubmitting}
                className="self-start"
            >
                {isSubmitting ? "Saving..." : "Save name"}
            </Button>
        </form>
    );
}

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Edit3, Mail, MapPin } from "lucide-react";
import api, { getApiError } from "../api/client";
import useAuth from "../auth/useAuth";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import Card from "../components/Card";
import ErrorState from "../components/ErrorState";
import Input from "../components/Input";
import PageHeader from "../components/PageHeader";
import PageSeo from "../components/PageSeo";
import ProfileCompletionCard from "../components/ProfileCompletionCard";
import PageSkeleton from "../components/PageSkeleton";
import Textarea from "../components/Textarea";

function maxAdultDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 18);
  return date.toISOString().slice(0, 10);
}
function makeProfileSchema(isVolunteer) {
  return z
    .object({
      name: z.string().trim().min(2, "Enter your full name.").max(100),
      mobile: z
        .string()
        .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
      city: z.string().trim().min(1, "Enter your city.").max(100),
      gender: z.string(),
      dateOfBirth: z.union([z.iso.date(), z.literal("")]),
      skillsText: z.string(),
      bio: z.string().max(2000),
    })
    .superRefine((values, context) => {
      if (
        isVolunteer &&
        !["woman", "man", "nonBinary", "preferNotToSay"].includes(values.gender)
      )
        context.addIssue({
          code: "custom",
          path: ["gender"],
          message: "Choose a gender option.",
        });
      if (isVolunteer && !values.dateOfBirth)
        context.addIssue({
          code: "custom",
          path: ["dateOfBirth"],
          message: "Enter your date of birth.",
        });
      if (
        isVolunteer &&
        values.dateOfBirth &&
        values.dateOfBirth > maxAdultDate()
      )
        context.addIssue({
          code: "custom",
          path: ["dateOfBirth"],
          message: "Volunteers must be 18 or older.",
        });
      const skills = values.skillsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (skills.length > 20 || skills.some((item) => item.length > 40))
        context.addIssue({
          code: "custom",
          path: ["skillsText"],
          message: "Enter up to 20 skills, each 40 characters or fewer.",
        });
      if (values.bio.trim().split(/\s+/).filter(Boolean).length > 100)
        context.addIssue({
          code: "custom",
          path: ["bio"],
          message: "Bio must be 100 words or fewer.",
        });
    });
}

function dateValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export default function ProfilePage() {
  const { user, uploadProfilePhoto } = useAuth();
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState(0);
  const [missingFields, setMissingFields] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [photoError, setPhotoError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(makeProfileSchema(user.role === "volunteer")),
    mode: "onBlur",
  });
  const values = watch();
  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await api.get("/me/profile");
      const data = response.data.profile;
      setProfile(data);
      setCompletion(response.data.profileCompletion);
      setMissingFields(response.data.missingFields || []);
      reset({
        name: data.name || "",
        mobile: data.mobile || "",
        city: data.city || "",
        gender: data.gender || "",
        dateOfBirth: dateValue(data.dateOfBirth),
        skillsText: (data.skills || []).join(", "),
        bio: data.bio || "",
      });
      setStatus("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load your profile."));
      setStatus("error");
    }
  }, [reset]);
  useEffect(() => {
    void load();
  }, [load]);

  function selectPhoto(event) {
    const file = event.target.files?.[0] || null;
    if (file && !["image/jpeg", "image/png"].includes(file.type)) {
      setPhotoError("Choose a JPG or PNG image.");
      return;
    }
    if (file && file.size > 2 * 1024 * 1024) {
      setPhotoError("Choose an image no larger than 2 MB.");
      return;
    }
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : "");
    setPhotoError("");
  }

  async function save(valuesToSave) {
    setSaving(true);
    setError("");
    try {
      if (photo) {
        const photoUrl = await uploadProfilePhoto(photo);
        setPhoto(null);
        setProfile((current) => ({ ...current, profilePhotoUrl: photoUrl }));
      }
      const skills = valuesToSave.skillsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const payload = {
        name: valuesToSave.name.trim(),
        mobile: valuesToSave.mobile,
        city: valuesToSave.city.trim(),
        skills,
        bio: valuesToSave.bio.trim(),
        ...(user.role === "volunteer"
          ? {
              gender: valuesToSave.gender,
              dateOfBirth: valuesToSave.dateOfBirth,
            }
          : {}),
      };
      const response = await api.patch("/me/profile", payload);
      setProfile(response.data.profile);
      setCompletion(response.data.profileCompletion);
      setMissingFields(response.data.missingFields || []);
      reset({
        ...valuesToSave,
        name: response.data.profile.name,
        skillsText: skills.join(", "),
      });
      setPhoto(null);
      setPreview("");
      setEditing(false);
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "We couldn’t save your profile. Your changes are still here.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading")
    return (
      <div className="py-8">
        <PageSkeleton label="Loading your profile" />
      </div>
    );
  if (status === "error")
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorState
          title="Couldn’t load your profile"
          message={error}
          onRetry={load}
        />
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl">
      <PageSeo
        title="Profile"
        description="View and update your CrewUp volunteer profile."
      />
      <PageHeader
        eyebrow="Your account"
        title="Profile"
        description="Keep your details current so organizers know who is joining their crew."
        actions={
          <Button
            variant={editing ? "secondary" : "primary"}
            onPress={() => {
              if (editing)
                reset({
                  name: profile.name || "",
                  mobile: profile.mobile || "",
                  city: profile.city || "",
                  gender: profile.gender || "",
                  dateOfBirth: dateValue(profile.dateOfBirth),
                  skillsText: (profile.skills || []).join(", "),
                  bio: profile.bio || "",
                });
              setEditing((value) => !value);
            }}
          >
            {editing ? (
              "Cancel editing"
            ) : (
              <>
                <Edit3 size={17} aria-hidden="true" />
                Edit profile
              </>
            )}
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,.85fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar
              name={profile.name}
              src={preview || profile.profilePhotoUrl}
              size="lg"
            />
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold">{profile.name}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                <MapPin size={16} aria-hidden="true" />
                {profile.city || "City not added"}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                <Mail size={16} aria-hidden="true" />
                {user.email}
              </p>
            </div>
          </div>
        </Card>
        <ProfileCompletionCard
          completion={completion}
          missingFields={missingFields}
          profileTo={user.role === "organizer" ? "/profile" : "/app/profile"}
        />
      </div>
      {editing ? (
        <Card className="mt-4 p-5 sm:p-6">
          <form
            onSubmit={handleSubmit(save)}
            noValidate
            className="grid gap-4 sm:grid-cols-2"
          >
            <Input
              id="profile-name"
              label="Full name"
              autoComplete="name"
              {...register("name")}
              error={errors.name?.message}
              required
            />
            <Input
              id="profile-mobile"
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              {...register("mobile")}
              error={errors.mobile?.message}
              required
            />
            <Input
              id="profile-city"
              label="City"
              autoComplete="address-level2"
              {...register("city")}
              error={errors.city?.message}
              required
            />
            <Input
              id="profile-email"
              label="Email (read only)"
              type="email"
              value={user.email}
              readOnly
              aria-label="Email address, read only"
            />
            {user.role === "volunteer" && (
              <>
                <div className="grid gap-1.5">
                  <label
                    htmlFor="profile-gender"
                    className="text-sm font-semibold"
                  >
                    Gender
                  </label>
                  <select
                    id="profile-gender"
                    aria-invalid={Boolean(errors.gender)}
                    aria-describedby={
                      errors.gender ? "profile-gender-error" : undefined
                    }
                    {...register("gender")}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Choose an option</option>
                    <option value="man">Male</option>
                    <option value="woman">Female</option>
                    <option value="nonBinary">Non-binary</option>
                    <option value="preferNotToSay">Prefer not to say</option>
                  </select>
                  {errors.gender && (
                    <p
                      id="profile-gender-error"
                      className="text-sm text-red-700"
                    >
                      {errors.gender.message}
                    </p>
                  )}
                </div>
                <Input
                  id="profile-dob"
                  label="Date of birth"
                  type="date"
                  max={maxAdultDate()}
                  {...register("dateOfBirth")}
                  error={errors.dateOfBirth?.message}
                />
              </>
            )}
            <div>
              <p className="text-sm font-semibold">Profile photo</p>
              <label
                htmlFor="profile-photo"
                className="mt-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Camera size={17} aria-hidden="true" />
                Change photo (JPG/PNG, max 2 MB)
              </label>
              <input
                id="profile-photo"
                type="file"
                accept="image/jpeg,image/png"
                onChange={selectPhoto}
                className="sr-only"
              />
              {photoError && (
                <p className="mt-1 text-sm text-red-700">{photoError}</p>
              )}
            </div>
            <Input
              id="profile-skills"
              label="Skills (comma separated)"
              {...register("skillsText")}
              error={errors.skillsText?.message}
            />
            <div className="sm:col-span-2">
              <Textarea
                id="profile-bio"
                label="Bio (up to 100 words)"
                rows={4}
                {...register("bio")}
                error={errors.bio?.message}
              />
              <p className="mt-1 text-right text-xs text-slate-500">
                {(values?.bio || "").trim().split(/\s+/).filter(Boolean).length}
                /100 words
              </p>
            </div>
            <p className="sm:col-span-2 text-sm text-slate-500">
              Date of birth can only be updated to a date that meets the 18+
              volunteer requirement.
            </p>
            {error && (
              <p
                className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2 dark:bg-red-950 dark:text-red-100"
                role="alert"
              >
                {error}
              </p>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save profile"}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="mt-4 p-5 sm:p-6">
          <h2 className="text-lg font-bold">About you</h2>
          <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-700 dark:text-slate-200">
            {profile.bio || "Add a short introduction to your profile."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(profile.skills || []).length ? (
              profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">
                No skills added yet
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

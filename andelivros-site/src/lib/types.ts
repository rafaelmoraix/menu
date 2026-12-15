export type News = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  cover_url: string | null;
  published: boolean;
  published_at: string;
};

export type EventItem = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  cover_url: string | null;
  published: boolean;
};

export type Video = {
  id: string;
  title: string;
  label: string;
  youtube_id: string;
  published: boolean;
  published_at: string;
};

export type Material = { id: string; title: string; url: string; size_label: string | null };

export type Lesson = {
  id: string;
  module_id: string;
  title: string;
  description: string;
  youtube_id: string | null;
  duration_min: number;
  position: number;
  lesson_materials?: Material[];
};

export type Module = {
  id: string;
  course_id: string;
  title: string;
  position: number;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  cover_url: string | null;
  instructor_name: string;
  instructor_bio: string;
  published: boolean;
  position: number;
};

export type CourseWithModules = Course & { modules: Module[] };

export type Profile = {
  id: string;
  full_name: string;
  city: string | null;
  role: "aluno" | "admin";
  email?: string;
};

export type Enrollment = {
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
  certificate_code: string;
};

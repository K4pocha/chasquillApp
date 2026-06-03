import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { RequestQuoteForm } from "@/components/professional/request-quote-form";
import { formatCurrency, formatRelativeDate, getInitials, truncate } from "@/lib/utils";
import { MapPin, Clock, Briefcase, CheckCircle, FileText, Star } from "lucide-react";
import type { Metadata } from "next";

async function getProfessional(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      image: true,
      createdAt: true,
      professionalProfile: {
        select: {
          id: true,
          bio: true,
          city: true,
          state: true,
          country: true,
          hourlyRate: true,
          currency: true,
          experienceYears: true,
          ratingAvg: true,
          reviewCount: true,
          verificationStatus: true,
          isAvailable: true,
          resumeUrl: true,
          categories: {
            select: {
              category: { select: { name: true, slug: true, icon: true, groupName: true } },
            },
          },
          workPhotos: { select: { id: true, url: true, caption: true }, orderBy: { createdAt: "desc" } },
        },
      },
      receivedReviews: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          client: { select: { name: true, image: true } },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const user = await getProfessional(id);
  if (!user) return { title: "Profesional no encontrado" };
  return {
    title: user.name ?? "Profesional",
    description: truncate(user.professionalProfile?.bio ?? "Profesional en Chasquilla", 160),
  };
}

export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, session] = await Promise.all([getProfessional(id), auth()]);

  if (!user || !user.professionalProfile) notFound();

  const profile = user.professionalProfile;
  const isOwn = session?.user.id === user.id;
  const canRequest = session && !isOwn;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left column: profile info ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-6">
                <Avatar className="h-24 w-24 ring-4 ring-indigo-100 shrink-0">
                  <AvatarImage src={user.image ?? undefined} alt={user.name ?? ""} />
                  <AvatarFallback className="text-2xl">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex flex-wrap items-start gap-2">
                    <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                    {profile.verificationStatus === "VERIFIED" && (
                      <Badge variant="verified" className="mt-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Verificado
                      </Badge>
                    )}
                    {profile.isAvailable && (
                      <Badge variant="success" className="mt-1">Disponible</Badge>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    {profile.city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {profile.city}
                        {profile.state ? `, ${profile.state}` : ""}
                      </span>
                    )}
                    {profile.experienceYears > 0 && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4" />
                        {profile.experienceYears} año{profile.experienceYears !== 1 ? "s" : ""} de experiencia
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      En Chasquilla desde {new Date(user.createdAt).getFullYear()}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <StarRating value={profile.ratingAvg} />
                    <span className="text-sm font-semibold text-gray-900">
                      {profile.ratingAvg.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-400">
                      ({profile.reviewCount} reseña{profile.reviewCount !== 1 ? "s" : ""})
                    </span>
                    {profile.hourlyRate && (
                      <span className="ml-auto text-lg font-bold text-indigo-600">
                        {formatCurrency(Number(profile.hourlyRate), profile.currency)}/hr
                      </span>
                    )}
                  </div>

                  {/* Categories */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {profile.categories.map(({ category }) => (
                      <Badge key={category.slug} variant="secondary">
                        {category.icon} {category.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {profile.bio && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <p className="text-gray-600 leading-relaxed whitespace-pre-line">{profile.bio}</p>
                </div>
              )}

              {profile.resumeUrl && (
                <div className="mt-4">
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:underline"
                  >
                    <FileText className="h-4 w-4" />
                    Ver currículum / certificaciones
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Portfolio */}
          {profile.workPhotos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Trabajos realizados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {profile.workPhotos.map((photo) => (
                    <div key={photo.id} className="group relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={photo.url}
                        alt={photo.caption ?? "Trabajo"}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                      {photo.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-xs p-2 translate-y-full group-hover:translate-y-0 transition-transform">
                          {photo.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reviews */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                Reseñas
                <Badge variant="secondary" className="ml-auto">
                  {profile.reviewCount}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user.receivedReviews.length === 0 ? (
                <p className="text-gray-400 text-sm">Aún no hay reseñas.</p>
              ) : (
                <div className="space-y-6">
                  {user.receivedReviews.map((review) => (
                    <div key={review.id} className="flex gap-4">
                      <Avatar className="h-9 w-9 shrink-0">
                        <AvatarImage src={review.client.image ?? undefined} />
                        <AvatarFallback className="text-xs">
                          {getInitials(review.client.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {review.client.name}
                          </span>
                          <StarRating value={review.rating} size={12} />
                          <span className="text-xs text-gray-400 ml-auto">
                            {formatRelativeDate(review.createdAt)}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="mt-1 text-sm text-gray-600 leading-relaxed">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Right column: contact/quote ── */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            {isOwn ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-500 mb-4">Este es tu perfil público.</p>
                  <a
                    href="/dashboard/profesional/perfil"
                    className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:underline font-medium"
                  >
                    Editar perfil
                  </a>
                </CardContent>
              </Card>
            ) : (
              <RequestQuoteForm
                professionalId={user.id}
                professionalName={user.name ?? "Profesional"}
                categories={profile.categories.map(({ category }) => category)}
                isLoggedIn={!!session}
                hourlyRate={profile.hourlyRate ? Number(profile.hourlyRate) : null}
                currency={profile.currency}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";
import { MapPin, Star, Clock, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, getInitials } from "@/lib/utils";

type ProfessionalCardProps = {
  user: {
    id: string;
    name: string | null;
    image: string | null;
    professionalProfile: {
      id: string;
      bio: string | null;
      city: string | null;
      state: string | null;
      hourlyRate: string | number | null | { toNumber: () => number };
      currency: string;
      ratingAvg: number;
      reviewCount: number;
      verificationStatus: string;
      isAvailable: boolean;
      categories: { category: { name: string; slug: string; icon: string | null } }[];
      workPhotos: { url: string }[];
    } | null;
  };
};

export function ProfessionalCard({ user }: ProfessionalCardProps) {
  const profile = user.professionalProfile;
  if (!profile) return null;

  return (
    <Link href={`/profesionales/${user.id}`}>
      <Card className="group h-full hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer overflow-hidden">
        {/* Cover photo */}
        {profile.workPhotos[0] ? (
          <div className="relative h-36 w-full overflow-hidden bg-gray-100">
            <Image
              src={profile.workPhotos[0].url}
              alt="Trabajo del profesional"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        ) : (
          <div className="h-36 w-full bg-gradient-to-br from-indigo-50 to-purple-50" />
        )}

        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Avatar className="h-12 w-12 ring-2 ring-white -mt-8 shrink-0 shadow">
              <AvatarImage src={user.image ?? undefined} alt={user.name ?? ""} />
              <AvatarFallback className="text-sm">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-semibold text-gray-900 truncate">{user.name}</h3>
                {profile.verificationStatus === "VERIFIED" && (
                  <CheckCircle className="h-4 w-4 text-blue-500 shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium text-gray-700">
                  {profile.ratingAvg.toFixed(1)}
                </span>
                <span className="text-xs text-gray-400">({profile.reviewCount})</span>
              </div>
            </div>
          </div>

          {profile.bio && (
            <p className="mt-3 text-sm text-gray-500 line-clamp-2 leading-relaxed">
              {profile.bio}
            </p>
          )}

          {/* Categories */}
          {profile.categories.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {profile.categories.slice(0, 2).map(({ category }) => (
                <Badge key={category.slug} variant="secondary" className="text-xs">
                  {category.icon} {category.name}
                </Badge>
              ))}
              {profile.categories.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{profile.categories.length - 2}
                </Badge>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <MapPin className="h-3.5 w-3.5" />
              <span>{profile.city ?? "Sin ubicación"}</span>
            </div>
            <div className="flex items-center gap-2">
              {profile.isAvailable && (
                <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                  <Clock className="h-3.5 w-3.5" />
                  Disponible
                </span>
              )}
              {profile.hourlyRate && (
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(parseFloat(String(profile.hourlyRate)), profile.currency)}/hr
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

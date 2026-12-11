import ServiceCard from "@/components/ServiceCard";
import type { ServiceCardData } from "@/lib/services";

export default function ServiceGrid({
  services,
  showCategory = false,
}: {
  services: ServiceCardData[];
  showCategory?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {services.map((service, index) => (
        <ServiceCard
          key={service.id}
          service={service}
          showCategory={showCategory}
          priority={index < 4}
        />
      ))}
    </div>
  );
}

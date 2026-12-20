"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCollection } from "@/lib/data/store";
import { useT } from "@/lib/i18n/provider";

/** Laedt realistische Beispieldaten, damit neue Nutzer die App sofort
    erleben koennen statt vor einer leeren Oberflaeche zu stehen.
    Alles ist als Beispiel beschriftet und kann jederzeit geloescht werden. */
export function DemoDataButton({ onDone }: { onDone?: () => void }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const customers = useCollection("customers");
  const properties = useCollection("properties");
  const buildings = useCollection("buildings");
  const rooms = useCollection("rooms");
  const assets = useCollection("assets");
  const damages = useCollection("damages");
  const orders = useCollection("orders");
  const maintenances = useCollection("maintenances");

  const load = () => {
    if (busy) return;
    setBusy(true);
    try {
      const customer = customers.create({
        type: "company",
        name: "Muster Verwaltung AG",
        address: { street: "Wasseramtstrasse 12", zip: "4500", city: "Solothurn", country: "CH" },
        phone: "032 000 00 00",
        email: "info@muster-verwaltung.ch",
        status: "active",
        contacts: [], contracts: [],
      } as never);

      const property = properties.create({
        name: "Beispiel-Liegenschaft Wasseramtstrasse 12",
        customerId: customer.id,
        address: { street: "Wasseramtstrasse 12", zip: "4500", city: "Solothurn", country: "CH" },
        status: "active",
      } as never);

      const floorUg = { id: "demo-floor-ug", name: "Untergeschoss", level: -1 };
      const floorEg = { id: "demo-floor-eg", name: "Erdgeschoss", level: 0 };
      const building = buildings.create({
        name: "Hauptgebäude",
        propertyId: property.id,
        address: { street: "Wasseramtstrasse 12", zip: "4500", city: "Solothurn", country: "CH" },
        status: "active",
        floors: [floorUg, floorEg],
      } as never);

      const roomHeizung = rooms.create({
        name: "Heizungskeller",
        buildingId: building.id,
        floorId: floorUg.id,
        type: "Technikraum",
      } as never);
      rooms.create({
        name: "Eingangshalle",
        buildingId: building.id,
        floorId: floorEg.id,
        type: "Verkehrsfläche",
      } as never);

      const asset = assets.create({
        name: "Heizkessel (Beispiel)",
        category: "Heizung",
        manufacturer: "Mustertherm",
        propertyId: property.id,
        buildingId: building.id,
        roomId: roomHeizung.id,
        status: "active",
      } as never);

      maintenances.create({
        title: "Heizungs-Service (Beispiel)",
        status: "planned",
        interval: "annual",
        propertyId: property.id,
        buildingId: building.id,
        assetId: asset.id,
        company: "Haustechnik Muster GmbH",
        nextDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      } as never);

      damages.create({
        title: "Wasserhahn tropft (Beispiel)",
        description: "Im Untergeschoss tropft der Wasserhahn beim Waschtrog.",
        status: "reported",
        priority: "medium",
        customerId: customer.id,
        propertyId: property.id,
        buildingId: building.id,
      } as never);

      orders.create({
        title: "Beispiel-Auftrag: Treppenhausreinigung prüfen",
        status: "new",
        priority: "low",
        customerId: customer.id,
        propertyId: property.id,
        buildingId: building.id,
      } as never);

      toast.success(t("onboarding.demo.done"));
      onDone?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={load} disabled={busy} data-testid="demo-data-load">
      <Sparkles className="size-4" aria-hidden />
      {busy ? t("onboarding.demo.loading") : t("onboarding.demo.load")}
    </Button>
  );
}

"use client";

import React from "react";
import { LookupColumn, LookupField } from "../reusable-lookup/LookUpField";
import {
  SalesAgent,
  getAllAgents,
  getPositionDesc,
} from "./agent-lookup.type";

const salesAgentColumns: LookupColumn<SalesAgent>[] = [
  { key: "id", header: "Agent ID" },
  { key: "name", header: "Full Name" },
  {
    key: "position",
    header: "Position",
    render: (value) => getPositionDesc(String(value)) ?? String(value),
  },
];

export function SearchAgentDialog({
  onSelectChange,
}: {
  onSelectChange?: (agent: SalesAgent | undefined) => void;
}) {
  const [selectAgent, setSelectAgent] = React.useState<SalesAgent | null>(null);

  return (
    <LookupField<SalesAgent>
      label=""
      placeholder="Search by agent name, ID, or position..."
      modalTitle="Search Agent"
      columns={salesAgentColumns}
      dataSource={getAllAgents()}
      searchKeys={["id", "firstName", "lastName", "position", "superiorId"]}
      onSelect={(e) => {
        onSelectChange?.(e ?? undefined);
        setSelectAgent(e);
      }}
      renderDisplay={(emp) => `${emp.name} (${emp.id})`}
      value={selectAgent}
      mobileItemConfig={{
        primaryText: (agent) => agent.name,
        secondaryText: (agent) =>
          getPositionDesc(agent.position) ?? agent.position,
        tertiaryText: (agent) => agent.branch,
        metaText: (agent) => agent.id,
        avatar: {
          getText: (agent) =>
            `${agent.firstName?.[0] ?? ""}${agent.lastName?.[0] ?? ""}`.toUpperCase(),
        },
      }}
    />
  );
}

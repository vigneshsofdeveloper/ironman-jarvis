const commandPatterns = [
  {
    action: "POWER_ON",
    phrases: [
      "power on",
      "turn on",
      "wake up",
      "system online",
      "activate arc reactor",
      "start the system",
    ],
  },
  {
    action: "POWER_OFF",
    phrases: ["power off", "shut down", "turn off system", "deactivate system"],
  },
  {
    action: "REPULSOR_ON",
    phrases: ["activate repulsors", "fire repulsors", "repulsor on", "fire"],
  },
  {
    action: "REPULSOR_OFF",
    phrases: ["stop repulsors", "repulsor off", "deactivate repulsors"],
  },
  {
    action: "SCAN_ON",
    phrases: [
      "start scanning",
      "enable scan mode",
      "scan the area",
      "activate scanner",
    ],
  },
  {
    action: "SCAN_OFF",
    phrases: ["stop scanning", "disable scan mode", "stop scanner"],
  },
  {
    action: "FLIGHT_ON",
    phrases: ["take off", "start flying", "activate flight", "launch", "fly"],
  },
  {
    action: "FLIGHT_OFF",
    phrases: ["land", "stop flying", "flight off", "return to ground"],
  },
  {
    action: "ARMOR_ON",
    phrases: ["activate armor", "enable armor", "iron man armor", "armor mode"],
  },
  {
    action: "ARMOR_OFF",
    phrases: ["stop armor", "disable armor", "deactivate armor"],
  },
  {
    action: "ROTATE_ON",
    phrases: [
      "rotate model",
      "start rotation",
      "rotate iron man",
      "360 rotation",
    ],
  },
  {
    action: "ROTATE_OFF",
    phrases: ["stop rotation", "disable rotation"],
  },
  {
    action: "ZOOM_IN",
    phrases: ["zoom in", "come closer", "move closer"],
  },
  {
    action: "ZOOM_OUT",
    phrases: ["zoom out", "move away", "go farther"],
  },
  {
    action: "RESET_CAMERA",
    phrases: ["reset camera", "reset view", "normal view", "default view"],
  },
  {
    action: "SYSTEM_STATUS",
    phrases: [
      "system status",
      "give me status",
      "report status",
      "how are you",
      "diagnostics",
    ],
  },
];

export function recognizeJarvisCommand(input) {
  const text = input
    .toLowerCase()
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) {
    return "UNKNOWN";
  }

  for (const group of commandPatterns) {
    const matched = group.phrases.some((phrase) => text.includes(phrase));

    if (matched) {
      return group.action;
    }
  }

  return "UNKNOWN";
}

export function getJarvisResponse(action) {
  const responses = {
    POWER_ON: "Systems coming online. Arc reactor activated.",
    POWER_OFF: "Powering down the system.",
    REPULSOR_ON: "Repulsors activated. Ready to fire.",
    REPULSOR_OFF: "Repulsor systems deactivated.",
    SCAN_ON: "Scanning environment. Analyzing surroundings.",
    SCAN_OFF: "Scanning mode deactivated.",
    FLIGHT_ON: "Flight systems activated. Taking off.",
    FLIGHT_OFF: "Landing sequence initiated.",
    ARMOR_ON: "Armor systems activated.",
    ARMOR_OFF: "Armor mode deactivated.",
    ROTATE_ON: "Starting 360 degree rotation.",
    ROTATE_OFF: "Rotation stopped.",
    ZOOM_IN: "Moving closer.",
    ZOOM_OUT: "Moving away.",
    RESET_CAMERA: "Restoring default camera position.",
    SYSTEM_STATUS: "All JARVIS systems are standing by.",
    UNKNOWN: "Sorry, I did not understand that command.",
  };

  return responses[action] || responses.UNKNOWN;
}

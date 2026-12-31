import Taro from "@tarojs/taro";
import type { PersonalityProfile } from "@vcti/shared/domain/vcti";

export function portraitPath(profile: PersonalityProfile) {
  return `/assets/archetypes/${profile.imageName.replace(/\.svg$/, ".png")}`;
}

export function showProfile(profile: PersonalityProfile) {
  return Taro.showModal({
    title: `${profile.code} · ${profile.chineseName}`,
    content: `${profile.summary}\n\n“${profile.quote}”`,
    showCancel: false,
    confirmText: "知道了",
    confirmColor: "#11766b",
  });
}

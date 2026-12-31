import { Button, Image, Text, View } from "@tarojs/components";
import { EASTER_EGG_CODES, PERSONALITY_CODES, personalityProfiles } from "@vcti/shared/domain/vcti";
import { portraitPath, showProfile } from "../../lib/portraits";
import "./index.scss";

export default function Gallery() {
  return (
    <View className="vcti catalog">
      <View className="eyebrow">Type gallery</View>
      <View className="note">选择角色，看看他们怎样写代码。</View>
      {[PERSONALITY_CODES, EASTER_EGG_CODES].map((codes, index) => (
        <View key={codes[0]}>
          <View className="group">
            {index === 0 ? "常规人格" : "隐藏人格"} · {codes.length}
          </View>
          <View className="collection">
            {codes.map((code) => {
              const profile = personalityProfiles[code];
              return (
                <Button key={code} className="btn tile" onClick={() => showProfile(profile)}>
                  <Image
                    lazyLoad
                    className="portrait"
                    mode="aspectFit"
                    src={portraitPath(profile)}
                  />
                  <Text className="code">{code}</Text>
                  <Text>{profile.chineseName}</Text>
                </Button>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

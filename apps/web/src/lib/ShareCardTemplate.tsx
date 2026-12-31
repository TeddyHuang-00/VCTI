import { type AssessmentResult, dimensions } from "@vcti/shared/domain/vcti";
import { DIMENSION_COLORS } from "@vcti/shared/lib/colors";

interface Props {
  result: AssessmentResult;
  archetypeDataUrl: string;
  questionnaireQrDataUrl: string;
}

export default function ShareCardTemplate({
  result,
  archetypeDataUrl,
  questionnaireQrDataUrl,
}: Props) {
  const { profile, dimensionScores } = result;
  return (
    <div
      style={{
        width: 720,
        height: 1000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        backgroundColor: "#f9faf6",
        color: "#152f32",
        fontFamily: "LXGW Neo XiHei",
        padding: "36px 0",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: 648,
          padding: "36px 0",
          backgroundColor: "#ffffff",
          border: "2px solid #dce5df",
          borderRadius: 32,
        }}
      >
        <img src={archetypeDataUrl} width={222} height={222} alt="" />
        <div style={{ fontSize: 40, color: "#11766b", letterSpacing: 5, marginTop: 10 }}>
          {profile.code}
        </div>
        <div style={{ fontSize: 48, marginTop: 6 }}>{profile.chineseName}</div>
        <div
          style={{ fontSize: 25, color: "#075b55", margin: "22px 0 16px" }}
        >{`“${profile.quote}”`}</div>
        {dimensions.map((dim) => {
          const score = dimensionScores[dim.id];
          const width = score.purity * 50;
          const value = Math.round(score.purity * 100);
          const left = score.leaning === "left";
          return (
            <div
              key={dim.id}
              style={{ width: 564, display: "flex", flexDirection: "column", marginTop: 26 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 22,
                  color: "#40565a",
                }}
              >
                <span>{`${dim.leftLetter} · ${dim.leftLabel}`}</span>
                <span style={{ color: "#152f32" }}>
                  {value === 0 ? "持平" : `${score.letter}   ${value}%`}
                </span>
                <span>{`${dim.rightLabel} · ${dim.rightLetter}`}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  position: "relative",
                  marginTop: 12,
                  height: 13,
                  borderRadius: 7,
                  backgroundColor: "#edf1ee",
                }}
              >
                {width > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: `${left ? 50 - width : 50}%`,
                      width: `${width}%`,
                      height: 13,
                      borderRadius: 7,
                      backgroundColor: DIMENSION_COLORS[dim.id][score.leaning],
                    }}
                  />
                )}
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: -4,
                    width: 2,
                    height: 21,
                    backgroundColor: "#152f32",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          height: 182,
          justifyContent: "space-between",
          width: 600,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 33, color: "#11766b" }}>VCTI · 编程人格测试</div>
          <div style={{ fontSize: 22, marginTop: 10, color: "#40565a" }}>
            扫码看看你是哪种编程人格
          </div>
        </div>
        <img src={questionnaireQrDataUrl} width={132} height={132} alt="" />
      </div>
    </div>
  );
}

import {
  type AssessmentResult,
  dimensions,
  type PersonalityProfile,
} from "@vcti/shared/domain/vcti";
import { DIMENSION_COLORS } from "@vcti/shared/lib/colors";

export function Portrait({ profile, basePath }: { profile: PersonalityProfile; basePath: string }) {
  return (
    <section className="portrait">
      <img
        width="216"
        height="216"
        src={`${basePath}archetypes/${profile.imageName}`}
        alt={profile.chineseName}
      />
      <strong>{profile.code}</strong>
      <h1>{profile.chineseName}</h1>
      <p>{profile.summary}</p>
      <blockquote>“{profile.quote}”</blockquote>
    </section>
  );
}

export default function ResultSummary({
  result,
  basePath,
}: {
  result: AssessmentResult;
  basePath: string;
}) {
  return (
    <div className="report-body">
      <Portrait profile={result.profile} basePath={basePath} />
      <section className="breakdown">
        <h2>四维倾向</h2>
        <p>离中线越远，偏向越明显。展开各项了解详情。</p>
        {dimensions.map((dim) => {
          const score = result.dimensionScores[dim.id];
          const left = score.leaning === "left";
          const value = Math.round(score.purity * 100);
          const color = DIMENSION_COLORS[dim.id][score.leaning];
          return (
            <details key={dim.id}>
              <summary>
                <span className="metric">
                  <b>{dim.name}</b>
                  <span>
                    {value === 0
                      ? "两侧持平"
                      : `${left ? dim.leftLabel : dim.rightLabel} · ${value}%`}
                  </span>
                  <svg aria-hidden="true" viewBox="0 0 20 20">
                    <path d="M5 8l5 5 5-5" />
                  </svg>
                </span>
                <span className="rail" aria-hidden="true">
                  <span
                    style={{
                      backgroundColor: color,
                      width: `${score.purity * 50}%`,
                      [left ? "right" : "left"]: "50%",
                    }}
                  />
                </span>
                <span className="ends">
                  <span>
                    {dim.leftLetter} · {dim.leftLabel}
                  </span>
                  <span>
                    {dim.rightLabel} · {dim.rightLetter}
                  </span>
                </span>
              </summary>
              <p>
                {dim.detailBody}
                {value === 0 && ` 本项由场景题决定字母 ${score.letter}。`}
              </p>
            </details>
          );
        })}
        {result.profile.isEasterEgg && (
          <p className="base-type">
            你的常规人格是{" "}
            <a href={`${basePath}result/${result.primaryCode.toLowerCase()}/`}>
              {result.primaryCode} · {result.primaryProfile.chineseName} ↗
            </a>
          </p>
        )}
      </section>
    </div>
  );
}

// A simple full-screen message (loading, missing invite link, …). UI v1: no
// frame of its own, so it keeps its layout and wording with the Beer text
// styles (handoff section 5).

interface Props {
  title: string
  text?: string
}

export function MessageScreen({ title, text }: Props) {
  return (
    <main className="screen screen--centered message screen-fade">
      <h1 className="t-title">{title}</h1>
      {text && <p className="t-body soft">{text}</p>}
    </main>
  )
}

export function AiOff({ what }: { what: string }) {
  return (
    <p className="note">
      {what} is switched off on this site for now. The sample stories, your own words and your own pictures all work. To use AI now,{" "}
      <a className="link" href="https://github.com/emaddawood1991-tech/wonder-tales-studio#readme">run the app on your computer</a>.
    </p>
  );
}

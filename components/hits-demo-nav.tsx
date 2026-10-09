const showroomUrl =
  "https://handsinthesmoke.com/showroom?demo=apex_auto_lab&demo_id=apex_auto_lab&utm_source=apex_auto_lab&utm_medium=demo_navigation&utm_campaign=interactive_demos&utm_content=return_showroom#interactive-demos";

const contactUrl =
  "https://handsinthesmoke.com/contact?intent=website&path=direct&source=showroom&demo=apex_auto_lab&demo_id=apex_auto_lab&return=https%3A%2F%2Fapex-auto-lab.handsinthesmoke.com";

export function HitsDemoNav() {
  return (
    <aside
      className="hits-demo-nav"
      aria-label="Hands in the Smoke demonstration navigation"
    >
      <p className="hits-demo-nav__identity">
        <span className="hits-demo-nav__mark" aria-hidden="true">
          HITS
        </span>
        <span>A Hands in the Smoke Demonstration</span>
      </p>

      <nav className="hits-demo-nav__links" aria-label="Hands in the Smoke links">
        <a href={showroomUrl}>Return to HITS Showroom</a>
        <a href={contactUrl}>Contact the Builder</a>
      </nav>
    </aside>
  );
}

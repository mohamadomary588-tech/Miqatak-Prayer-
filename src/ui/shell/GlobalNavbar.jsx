import { NavbarLocationStrip } from './NavbarLocationStrip.jsx';
import { NavbarPrimaryBar } from './NavbarPrimaryBar.jsx';
import { NavbarUtilityBar } from './NavbarUtilityBar.jsx';

export function GlobalNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full">
      <NavbarUtilityBar />
      <NavbarPrimaryBar />
      <NavbarLocationStrip />
    </header>
  );
}

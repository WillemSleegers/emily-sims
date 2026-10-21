// Loaded as a blocking script in every page's <head>, so the right theme is
// applied before the first paint instead of flashing light-then-dark.
// Uses the saved choice if there is one, otherwise the OS preference.
{
  const saved = localStorage.getItem("theme")
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches

  if (saved === "dark" || (saved === null && prefersDark)) {
    document.documentElement.classList.add("dark")
  }
}

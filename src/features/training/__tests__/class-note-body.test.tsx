import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ClassNoteBody } from "../class-note-body";

describe("ClassNoteBody", () => {
  it("renders one list per blank-line separated block", () => {
    const { container } = render(<ClassNoteBody body={"* uno\n\n* dos"} />);
    expect(container.querySelectorAll("ul")).toHaveLength(2);
  });

  it("keeps consecutive list items in a single list", () => {
    const { container } = render(<ClassNoteBody body={"* uno\n* dos"} />);
    expect(container.querySelectorAll("ul")).toHaveLength(1);
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("renders bold spans and leaves other markers literal", () => {
    const { container } = render(<ClassNoteBody body={"**Fuerte** y # literal"} />);
    expect(container.querySelector("strong")?.textContent).toBe("Fuerte");
    expect(screen.getByText(/# literal/)).toBeInTheDocument();
  });

  it("renders bold text that contains an asterisk", () => {
    const { container } = render(<ClassNoteBody body={"**a*b**"} />);
    expect(container.querySelector("strong")?.textContent).toBe("a*b");
  });
});

import { act } from "react";
import { afterEach, expect, it } from "vitest";
import { render } from "../../../../touch/test/render";
import { useLexisWortEntwurf } from "./useLexisWortEntwurf";

let cleanup: (() => void) | undefined;
afterEach(() => { cleanup?.(); cleanup = undefined; });

it("retains word and import drafts when the form tab is hidden and reopened", () => {
  let draft: ReturnType<typeof useLexisWortEntwurf>;
  function Host({ visible }: { visible: boolean }) {
    draft = useLexisWortEntwurf();
    return visible ? <output>{draft.neuWort}|{draft.neuUebers}|{draft.importText}|{draft.neuNiveau}</output> : null;
  }
  const view = render(<Host visible />);
  cleanup = view.unmount;
  act(() => {
    draft.setNeuWort("av");
    draft.setNeuUebers("Wasser");
    draft.setImportText("nan;Brot");
    draft.setNeuNiveau("B1");
  });
  view.rerender(<Host visible={false} />);
  expect(view.container.textContent).toBe("");
  view.rerender(<Host visible />);
  expect(view.container.textContent).toBe("av|Wasser|nan;Brot|B1");
});

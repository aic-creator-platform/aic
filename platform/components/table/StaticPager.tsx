/* AIC Creator Platform: the pager under a list whose further pages need the backend (stage 13): the range shown,
   with Previous and Next not yet live. */
export function StaticPager({ label }: { label: string }) {
  return (
    <div className="m-pager">
      <span>{label}</span>
      <span className="m-pager__btns">
        <button className="a-button -secondary -sm" type="button" disabled>
          Previous
        </button>
        <button className="a-button -secondary -sm" type="button" disabled>
          Next
        </button>
      </span>
    </div>
  );
}

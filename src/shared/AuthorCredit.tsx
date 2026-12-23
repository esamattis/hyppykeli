const LINK = "border-0 text-inherit no-underline";

export function AuthorCredit() {
    return (
        <span class="AuthorCredit author-credit absolute top-0 right-0 me-1 text-3xs">
            by{" "}
            <a class={LINK} href="https://esamatti.fi">
                esamatti.fi
            </a>
            ,{" "}
            <a
                class={LINK}
                href="https://github.com/esamattis/hyppykeli/graphs/contributors?all=1"
            >
                friends
            </a>{" "}
            and bots
        </span>
    );
}

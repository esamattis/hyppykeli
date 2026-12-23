import "./AuthorCredit.css";

export function AuthorCredit() {
    return (
        <span class="AuthorCredit author-credit text-rem-0-5 me-1">
            by <a href="https://esamatti.fi">esamatti.fi</a>,{" "}
            <a href="https://github.com/esamattis/hyppykeli/graphs/contributors?all=1">
                friends
            </a>{" "}
            and bots
        </span>
    );
}

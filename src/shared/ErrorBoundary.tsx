import { t } from "#app/i18n/index.ts";
import { Component } from "preact";
import type { ComponentChildren, ErrorInfo } from "preact";

interface ErrorBoundaryProps {
    children?: ComponentChildren;
    fallback?: ComponentChildren;
}

export class ErrorBoundary extends Component<
    ErrorBoundaryProps,
    { hasError: boolean }
> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback ?? <div>{t("common.error")}</div>;
        }

        return this.props.children;
    }
}

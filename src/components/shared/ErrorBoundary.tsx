import type { ReactElement, ReactNode } from 'react'
import { Component } from 'react'

export interface ErrorBoundaryProps {
  children: ReactNode
  resetKey?: string
  fallback: (error: Error, reset: () => void) => ReactElement
}

interface ErrorBoundaryState {
  error: Error | null
  resetKey?: string
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { error }
  }

  static getDerivedStateFromProps(
    props: ErrorBoundaryProps,
    state: ErrorBoundaryState,
  ): Partial<ErrorBoundaryState> | null {
    if (state.error !== null && state.resetKey !== props.resetKey) {
      return { error: null, resetKey: props.resetKey }
    }
    if (state.resetKey !== props.resetKey) {
      return { resetKey: props.resetKey }
    }
    return null
  }

  private reset = (): void => {
    this.setState({ error: null })
  }

  render(): ReactElement {
    if (this.state.error) {
      return this.props.fallback(this.state.error, this.reset)
    }
    return <>{this.props.children}</>
  }
}

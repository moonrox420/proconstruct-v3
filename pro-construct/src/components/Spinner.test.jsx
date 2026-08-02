import { render } from '@testing-library/react';
import Spinner from './Spinner';

describe('Spinner', () => {
  it('renders an SVG with the spin animation class', () => {
    const { container } = render(<Spinner />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg.getAttribute('class')).toContain('animate-spin');
  });

  it('applies a custom className', () => {
    const { container } = render(<Spinner className="text-neon" />);
    expect(container.querySelector('svg').getAttribute('class')).toContain('text-neon');
  });
});

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import MouseOverZoomImage from '@/components/MouseOverZoomImage';
import SlideShow from '@/components/SlideShow';

// Tween captures performance.now at import time. Give it a clock that follows
// Jest's timers while retaining the real animation and slideshow code.
jest.mock('@tweenjs/tween.js', () => {
  const originalNow = performance.now;
  performance.now = () => Date.now();
  const tween = jest.requireActual('@tweenjs/tween.js');
  performance.now = originalNow;
  return tween;
});

const bounds = { left: 20, top: 40, width: 400, height: 600 };

// jsdom has no PointerEvent implementation or layout. Keep the actual
// slideshow and its timers; supply only the browser event and viewport data.
function point(target, type, { pointerType = 'mouse', clientX = 120, clientY = 190 } = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  fireEvent(target, event);
}

function viewport(image = screen.getByRole('img')) {
  const element = image.parentElement;
  jest.spyOn(element, 'getBoundingClientRect').mockReturnValue(bounds);
  return element;
}

function advance(time) {
  act(() => jest.advanceTimersByTime(time));
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  cleanup();
  jest.clearAllTimers();
  jest.useRealTimers();
});

test('anchors zoom to the stationary viewport on entry and repeated movement', () => {
  render(<MouseOverZoomImage image="bottle.png" />);
  const image = screen.getByRole('img');
  const frame = viewport(image);
  const measureImage = jest.spyOn(image, 'getBoundingClientRect');

  point(frame, 'pointerover');
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('1.5');
  expect(frame.style.getPropertyValue('--zoom-origin')).toBe('25% 25%');
  point(frame, 'pointermove');
  point(frame, 'pointermove');
  expect(frame.style.getPropertyValue('--zoom-origin')).toBe('25% 25%');
  expect(measureImage).not.toHaveBeenCalled();

  point(frame, 'pointermove', { clientX: 900, clientY: -20 });
  expect(frame.style.getPropertyValue('--zoom-origin')).toBe('100% 0%');
  point(frame, 'pointerout');
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
  expect(frame.style.getPropertyValue('--zoom-origin')).toBe('');
});

test('ignores touch and resets zoom after cancellation, window blur and image replacement', () => {
  const { rerender } = render(<MouseOverZoomImage image="bottle.png" />);
  const frame = viewport();
  point(frame, 'pointerover', { pointerType: 'touch' });
  point(frame, 'pointermove', { pointerType: 'touch' });
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');

  point(frame, 'pointermove');
  point(frame, 'pointercancel');
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
  point(frame, 'pointermove');
  fireEvent.blur(window);
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
  point(frame, 'pointermove');
  rerender(<MouseOverZoomImage image="cocktail.png" />);
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
});

test('pauses autoplay for repeated hover and resumes after leaving', () => {
  render(<SlideShow slideShowImages={['bottle.png', 'cocktail.png']} />);
  const frame = viewport();
  fireEvent.mouseEnter(frame);
  fireEvent.mouseEnter(frame);
  advance(10000);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'bottle.png');

  fireEvent.mouseLeave(frame);
  advance(5500);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'cocktail.png');
});

test('manual navigation resets zoom and stays paused while hovered', () => {
  render(<SlideShow slideShowImages={['bottle.png', 'cocktail.png']} />);
  const frame = viewport();
  fireEvent.mouseEnter(frame);
  point(frame, 'pointerover');
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('1.5');
  fireEvent.click(screen.getByRole('button', { name: 'Next Slide' }));
  advance(32);
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
  point(frame, 'pointermove');
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
  advance(500);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'cocktail.png');
  advance(10000);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'cocktail.png');
  fireEvent.click(screen.getByRole('button', { name: 'Previous Slide' }));
  advance(500);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'bottle.png');
  expect(frame.style.getPropertyValue('--zoom-scale')).toBe('');
});

test('keeps navigation available without hover and pauses while controls have focus', () => {
  render(<SlideShow slideShowImages={['bottle.png', 'cocktail.png']} />);
  const next = screen.getByRole('button', { name: 'Next Slide' });
  const previous = screen.getByRole('button', { name: 'Previous Slide' });
  fireEvent.focus(next);
  advance(10000);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'bottle.png');
  fireEvent.blur(next, { relatedTarget: previous });
  fireEvent.focus(previous);
  advance(10000);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'bottle.png');
  fireEvent.blur(previous, { relatedTarget: document.body });
  advance(5500);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'cocktail.png');
});

test('handles empty and single-image galleries without navigation or autoplay', () => {
  const { container, rerender } = render(<SlideShow slideShowImages={[]} />);
  expect(container).toBeEmptyDOMElement();
  rerender(<SlideShow slideShowImages={['bottle.png']} />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  advance(10000);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'bottle.png');
});

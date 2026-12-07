import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HowToPage } from './HowToPage';
import { HOW_TO_PDF_URL, HOW_TO_SLIDES } from '../data/how-to-slides';

function renderHowTo(initialEntry = '/how-to') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/how-to" element={<HowToPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('HowToPage', () => {
  it('renders slide 1 by default in English LTR with Download PDF link', () => {
    const { container } = renderHowTo();
    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveAttribute('lang', 'en');
    expect(wrapper).toHaveAttribute('dir', 'ltr');

    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[0]!.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(`Slide 1 of ${HOW_TO_SLIDES.length}`)).toBeInTheDocument();

    const pdfLink = screen.getByRole('link', { name: /Download PDF/i });
    expect(pdfLink).toHaveAttribute('href', HOW_TO_PDF_URL);
    expect(pdfLink).toHaveAttribute('download', 'partner-masjid-admin-guide.pdf');
  });

  it('opens directly on the requested ?slide=N query param', () => {
    renderHowTo('/how-to?slide=8');
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[7]!.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(`Slide 8 of ${HOW_TO_SLIDES.length}`)).toBeInTheDocument();
  });

  it('navigates with Previous and Next buttons and disables bounds', () => {
    renderHowTo('/how-to');
    const prevButton = screen.getByRole('button', { name: /Previous/i });
    const nextButton = screen.getByRole('button', { name: /Next/i });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    fireEvent.click(nextButton);
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[1]!.title }),
    ).toBeInTheDocument();
    expect(prevButton).toBeEnabled();
  });

  it('supports keyboard navigation (ArrowRight, ArrowLeft, End, Home)', () => {
    renderHowTo('/how-to');

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[1]!.title }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[0]!.title }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'End' });
    const lastSlide = HOW_TO_SLIDES[HOW_TO_SLIDES.length - 1]!;
    expect(screen.getByRole('heading', { level: 1, name: lastSlide.title })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Home' });
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[0]!.title }),
    ).toBeInTheDocument();
  });

  it('supports touch swipe left/right without hijacking vertical scroll', () => {
    renderHowTo('/how-to');
    const carousel = screen.getByRole('region', { name: /Partner Masjid Admin Tutorial/i });

    // Horizontal swipe left -> next slide
    fireEvent.touchStart(carousel, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 100, clientY: 105 }] });
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[1]!.title }),
    ).toBeInTheDocument();

    // Vertical scroll gesture -> stays on slide 2
    fireEvent.touchStart(carousel, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 140, clientY: 220 }] });
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[1]!.title }),
    ).toBeInTheDocument();

    // Horizontal swipe right -> previous slide
    fireEvent.touchStart(carousel, { touches: [{ clientX: 100, clientY: 100 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 200, clientY: 105 }] });
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[0]!.title }),
    ).toBeInTheDocument();
  });

  it('jumps to a slide from the Table of Contents and opens/closes mobile drawer and lightbox', () => {
    renderHowTo('/how-to');

    // Jump via desktop sidebar TOC
    const sidebarNav = screen.getByRole('navigation', { name: 'Tutorial contents' });
    const step5Button = within(sidebarNav).getByRole('button', {
      name: new RegExp(HOW_TO_SLIDES[4]!.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    });
    fireEvent.click(step5Button);
    expect(
      screen.getByRole('heading', { level: 1, name: HOW_TO_SLIDES[4]!.title }),
    ).toBeInTheDocument();

    // Open and close mobile contents drawer
    fireEvent.click(screen.getByRole('button', { name: 'Open tutorial contents' }));
    expect(screen.getByRole('dialog', { name: 'Tutorial contents' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Tutorial contents' })).not.toBeInTheDocument();

    // Open and close screenshot zoom lightbox
    fireEvent.click(
      screen.getByRole('button', { name: `Zoom screenshot for ${HOW_TO_SLIDES[4]!.title}` }),
    );
    expect(
      screen.getByRole('dialog', { name: `Zoomed screenshot: ${HOW_TO_SLIDES[4]!.title}` }),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: `Zoomed screenshot: ${HOW_TO_SLIDES[4]!.title}` }),
    ).not.toBeInTheDocument();
  });
});

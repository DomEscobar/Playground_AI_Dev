import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App Component', () => {
  it('renders the kanban board header', () => {
    render(<App />);
    const headerElement = screen.getByText(/Kanban Board/i);
    expect(headerElement).toBeInTheDocument();
  });

  it('renders the board selector section', () => {
    render(<App />);
    const boardSelector = screen.getByText(/Select Board/i);
    expect(boardSelector).toBeInTheDocument();
  });

  it('renders all three columns', () => {
    render(<App />);
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('renders initial tasks', () => {
    render(<App />);
    expect(screen.getByText('Design homepage')).toBeInTheDocument();
    expect(screen.getByText('Implement authentication')).toBeInTheDocument();
    expect(screen.getByText('Project setup')).toBeInTheDocument();
  });
});

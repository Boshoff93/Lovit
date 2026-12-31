import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MenuItem, Select, ThemeProvider, createTheme } from '@mui/material';
import { createWorkspaceTheme } from './workspaceTheme';

test('workspace select menus retain their options, selection and focus handling with faded paper', async () => {
  function Example() {
    const [value, setValue] = useState('one');
    return <ThemeProvider theme={createWorkspaceTheme(createTheme())}>
      <Select value={value} onChange={event => setValue(event.target.value)} inputProps={{ 'aria-label': 'Account' }}>
        <MenuItem value="one">First account</MenuItem><MenuItem value="two">Second account</MenuItem>
      </Select>
    </ThemeProvider>;
  }
  render(<Example />);
  const select = screen.getByRole('combobox', { name: 'Account' });
  fireEvent.mouseDown(select);
  const list = await screen.findByRole('listbox');
  expect(list.closest('.MuiMenu-paper')).toHaveAttribute('data-scroll-end', 'false');
  fireEvent.click(screen.getByRole('option', { name: 'Second account' }));
  await waitFor(() => expect(select).toHaveTextContent('Second account'));
  expect(select).toHaveFocus();
});

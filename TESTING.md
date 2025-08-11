# Testing Guide

This document provides instructions on how to run and write tests for the BikeTag application.

## Getting Started

### Prerequisites

Make sure you have all the necessary dependencies installed:

```bash
npm install
```

### Running Tests

To run all tests:

```bash
npm test
```

To run tests in watch mode (re-runs tests when files change):

```bash
npm test -- --watch
```

To run tests with coverage:

```bash
npm test -- --coverage
```

### Test Structure

Tests are organized in the following structure:

```
src/
├── components/
│   └── [componentName]/
│       └── [componentName].test.js
├── services/
│   └── [serviceName].test.js
└── setupTests.js
```

## Writing Tests

### Component Tests

Component tests use React Testing Library to test the UI components. Here's an example of how to test a component:

```javascript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import MyComponent from './MyComponent';

test('renders component correctly', () => {
  render(<MyComponent />);
  
  expect(screen.getByText('Hello World')).toBeInTheDocument();
});

test('handles button click', () => {
  const handleClick = jest.fn();
  render(<MyComponent onClick={handleClick} />);
  
  fireEvent.click(screen.getByRole('button'));
  
  expect(handleClick).toHaveBeenCalledTimes(1);
});
```

### Service Tests

Service tests mock external dependencies and test the business logic. Here's an example:

```javascript
import { myServiceFunction } from './myService';

// Mock external dependencies
jest.mock('../firebase/config', () => ({
  db: {}
}));

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn()
}));

test('service function returns correct data', async () => {
  // Mock the Firestore functions
  const firestore = require('firebase/firestore');
  firestore.getDoc.mockResolvedValue({
    exists: () => true,
    data: () => ({ id: '123', name: 'Test' })
  });

  const result = await myServiceFunction('123');
  
  expect(result.success).toBe(true);
  expect(result.data.name).toBe('Test');
});
```

## Mocking

### Mocking Context

To mock React context:

```javascript
jest.mock('../context/MyContext', () => ({
  useMyContext: () => ({
    currentUser: { uid: 'test-user' },
    // other context values
  })
}));
```

### Mocking Services

To mock services in component tests:

```javascript
jest.mock('../services/myService', () => ({
  myServiceFunction: jest.fn()
}));
```

## Coverage

The test suite collects coverage information by default. Coverage reports are generated in the `coverage/` directory. You can view the HTML report by opening `coverage/lcov-report/index.html`.

## Continuous Integration

Tests are automatically run in the CI pipeline. Make sure all tests pass before merging changes.

## Best Practices

1. **Test one thing at a time**: Each test should focus on a single behavior or functionality.
2. **Use descriptive test names**: Test names should clearly describe what is being tested.
3. **Mock external dependencies**: Isolate the code under test by mocking external services.
4. **Test edge cases**: Include tests for error conditions and boundary values.
5. **Keep tests independent**: Tests should not depend on the execution order or state from other tests.
6. **Use realistic data**: Use data that represents real-world scenarios.
7. **Clean up after tests**: Reset mocks and clear test data between tests.

## Debugging Tests

If a test is failing and you need to debug it:

1. Run the test in watch mode: `npm test -- --watch`
2. Press `p` to filter by filename pattern
3. Press `t` to filter by test name pattern
4. Add `console.log` statements to see what's happening
5. Use `debugger` statements to pause execution and inspect values

## Adding New Tests

When adding new tests:

1. Create a test file with the same name as the component/service, but with `.test.js` extension
2. Import the necessary testing utilities
3. Write tests for all major functionality
4. Include tests for error cases
5. Run the test suite to ensure all tests pass
6. Check coverage to ensure adequate test coverage
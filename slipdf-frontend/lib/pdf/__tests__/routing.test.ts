import { describe, it, expect } from 'vitest';
import { shouldRouteToServerAssisted } from '../routing';
import { getRoutingMessage } from '../messages';

describe('routing logic', () => {
  it('should identify server-assisted required flows', () => {
    expect(shouldRouteToServerAssisted('server_assisted_required')).toBe(true);
    expect(shouldRouteToServerAssisted('unsupported_client_flow')).toBe(true);
    expect(shouldRouteToServerAssisted('browser_safe')).toBe(false);
    expect(shouldRouteToServerAssisted('invalid_file')).toBe(false);
  });

  it('should build correct messages for browser-safe files', () => {
    const message = getRoutingMessage('browser_safe');
    expect(message.isError).toBe(false);
    expect(message.heading).toBe('Ready to go');
  });

  it('should build correct error messages for invalid files', () => {
    const message = getRoutingMessage('invalid_file', 'not_pdf');
    expect(message.isError).toBe(true);
    expect(message.heading).toBe('Invalid File Type');
  });

  it('should build correct guidance messages for server-assisted flows', () => {
    const message = getRoutingMessage('server_assisted_required', 'browser_limit_exceeded');
    expect(message.isError).toBe(false);
    expect(message.heading).toBe('Large File Detected');
  });
});

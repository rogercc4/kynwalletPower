import { InMemoryRegistrationDiagnostics } from './InMemoryRegistrationDiagnostics';

describe('InMemoryRegistrationDiagnostics', () => {
  it('registra eventos allowlist y contadores por resultado', () => {
    const diagnostics = new InMemoryRegistrationDiagnostics();

    diagnostics.record('created', 'success');
    diagnostics.record('invalid', 'validation');
    diagnostics.record('email-already-registered', 'duplicate-email');
    diagnostics.record('unavailable', 'gateway-error');

    expect(diagnostics.getSnapshot()).toEqual({
      events: [
        { event: 'registration.outcome', outcome: 'created', reasonCode: 'success' },
        { event: 'registration.outcome', outcome: 'invalid', reasonCode: 'validation' },
        {
          event: 'registration.outcome',
          outcome: 'email-already-registered',
          reasonCode: 'duplicate-email',
        },
        { event: 'registration.outcome', outcome: 'unavailable', reasonCode: 'gateway-error' },
      ],
      counters: {
        created: 1,
        invalid: 1,
        'email-already-registered': 1,
        unavailable: 1,
      },
    });
  });

  it('mantiene como máximo los 100 eventos recientes y el total de contadores', () => {
    const diagnostics = new InMemoryRegistrationDiagnostics();

    for (let index = 0; index < 105; index += 1) {
      diagnostics.record('created', 'success');
    }

    const snapshot = diagnostics.getSnapshot();
    expect(snapshot.events).toHaveLength(100);
    expect(snapshot.counters.created).toBe(105);
  });

  it('no admite datos personales o credenciales en eventos', () => {
    const diagnostics = new InMemoryRegistrationDiagnostics();
    diagnostics.record('created', 'success');

    const snapshot = diagnostics.getSnapshot();
    const [event] = snapshot.events;
    expect(event).toBeDefined();
    if (!event) throw new Error('Expected a recorded event');
    expect(Object.keys(event).sort()).toEqual(['event', 'outcome', 'reasonCode']);
    expect(JSON.stringify(snapshot)).not.toContain('ana@example.test');
    expect(JSON.stringify(snapshot)).not.toContain('registro-test-123');
  });

  it('devuelve una instantánea aislada del estado interno', () => {
    const diagnostics = new InMemoryRegistrationDiagnostics();
    diagnostics.record('created', 'success');
    const snapshot = diagnostics.getSnapshot();

    (snapshot.events as { event: string; outcome: string; reasonCode: string }[]).length = 0;
    expect(diagnostics.getSnapshot().events).toHaveLength(1);
  });
});

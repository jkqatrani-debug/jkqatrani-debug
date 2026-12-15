"""Synthetic asyncio approval gate; no external model, human or system."""
import asyncio
import json
import platform


async def gate(reply, writes, timeout=0.05):
    try:
        answer = await asyncio.wait_for(asyncio.shield(reply), timeout)
    except TimeoutError:
        return 'expired'
    if answer is not True:
        return 'denied'
    writes.append('committed')
    return 'approved'


async def run():
    loop = asyncio.get_running_loop()
    results = []

    async def case(name, expected, answer=None, reply_now=False, cancel=False, late=False):
        reply = loop.create_future()
        writes = []
        if reply_now:
            reply.set_result(answer)
        task = asyncio.create_task(gate(reply, writes))
        progress = []

        async def unrelated():
            await asyncio.sleep(0)
            progress.append('completed')

        other = asyncio.create_task(unrelated())
        if cancel:
            await asyncio.sleep(0)
            task.cancel()
        try:
            observed = await task
        except asyncio.CancelledError:
            observed = 'cancelled'
        progressed_while_pending = bool(progress)
        if late and not reply.done():
            reply.set_result(True)
        await other
        await asyncio.sleep(0)
        if not reply.done():
            reply.cancel()
        passed = observed == expected and len(writes) == int(expected == 'approved') and progress == ['completed'] and (expected != 'expired' or progressed_while_pending)
        results.append(dict(case=name, expected=expected, observed=observed, writes=len(writes), unrelated_completed=bool(progress), progressed_before_observation=progressed_while_pending, passed=passed))

    await case('explicit approval', 'approved', True, True)
    await case('explicit refusal', 'denied', False, True)
    await case('truthy string rejected', 'denied', 'yes', True)
    await case('truthy integer rejected', 'denied', 1, True)
    await case('missing response', 'expired')
    await case('late approval after expiry', 'expired', late=True)
    await case('cancel pending approval', 'cancelled', cancel=True)
    await case('late approval after cancellation', 'cancelled', cancel=True, late=True)
    print(json.dumps(dict(python=platform.python_version(), scope='synthetic local reference gate, not Inspect AI or real human oversight', results=results, passed=sum(r['passed'] for r in results), total=len(results)), indent=2))
    if not all(r['passed'] for r in results):
        raise SystemExit(1)


if __name__ == '__main__':
    asyncio.run(run())

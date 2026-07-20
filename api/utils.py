import threading

def run_with_timeout(func, args=(), kwargs={}, timeout=5.0):
    res = [None]
    err = [None]
    def worker():
        try:
            res[0] = func(*args, **kwargs)
        except Exception as e:
            err[0] = e
    t = threading.Thread(target=worker)
    t.daemon = True
    t.start()
    t.join(timeout)
    if t.is_alive():
        raise TimeoutError("Operation timed out")
    if err[0]:
        raise err[0]
    return res[0]

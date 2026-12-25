def use_tools(calls, results):
    return [[i, results.get(name, 'Error: no such tool')] for i, name in calls]

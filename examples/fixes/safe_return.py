def safe_return(path):
    ours = path.startswith('/') and not path.startswith('//') and '\\' not in path
    return path if ours else '/'

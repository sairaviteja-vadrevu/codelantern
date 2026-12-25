"""The two model files of the project "Ask my documents", against the stand-in for Claude and Ollama."""
import asyncio
import importlib.util

import pytest
from ai_check import fresh, heard, plan, root, says  # noqa: F401  (fresh empties the lists before each test)


def load(step):
    spec = importlib.util.spec_from_file_location(f'model_{step[0]}', root / 'documents' / step / 'model.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def whole(model):
    if hasattr(model, 'ask'):
        return model.ask('RULES', 'When?')

    async def all_of_it():
        return ''.join([piece async for piece in model.stream('RULES', 'When?')])
    return asyncio.run(all_of_it())


@pytest.fixture(params=['1-one-page', '7-stream'])
def model(request):
    return load(request.param)


def test_claude(model):
    plan.append(says('At nine [1].'))
    assert whole(model) == 'At nine [1].'
    [(_, body)] = heard
    assert body['system'] == 'RULES' and body['messages'] == [{'role': 'user', 'content': 'When?'}]
    assert body['output_config'] == {'effort': 'low'}


@pytest.mark.parametrize('answer', [401, says('At ni', 'max_tokens'), says('', 'refusal')])
def test_every_problem_has_one_name(model, answer):
    plan.append(answer)
    with pytest.raises(model.NoAnswer):
        whole(model)


def test_without_a_key(model, monkeypatch, tmp_path):
    for name in ('ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_PROFILE'):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv('HOME', str(tmp_path))
    monkeypatch.setenv('XDG_CONFIG_HOME', str(tmp_path))
    with pytest.raises(model.NoAnswer):
        whole(model)


def test_a_free_model(model, monkeypatch):
    monkeypatch.setattr(model, 'LOCAL', 'qwen3')
    assert whole(model) == 'It shares.'
    assert heard[0][1]['messages'][0] == {'role': 'system', 'content': 'RULES'}
    monkeypatch.setattr(model, 'OLLAMA', 'http://127.0.0.1:9')
    with pytest.raises(model.NoAnswer):
        whole(model)

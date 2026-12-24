# No server to look after. The platform runs this when a request arrives.
import json


def handler(event, context):
    if event['rawPath'] == '/api/hello':
        query = event.get('queryStringParameters') or {}
        return answer(200, {'message': f"Hello {query.get('name', 'stranger')}"})
    return answer(404, {'error': 'Not found'})


def answer(status, body):
    return {
        'statusCode': status,
        'headers': {'Content-Type': 'application/json'},
        'body': json.dumps(body),
    }

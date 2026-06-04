import os
import re
from django.http import StreamingHttpResponse

def stream_file(request, file_path, content_type='audio/mpeg'):
    file_size = os.path.getsize(file_path)
    range_header = request.headers.get('Range', '').strip()
    range_match = re.match(
        r'bytes=(\d+)-(\d*)',
        range_header
    )
    start = 0
    end = file_size - 1
    if range_match:
        start = int(range_match.group(1))
        if range_match.group(2):
            end = int(range_match.group(2))
    chunk_size = (end - start) + 1
    file = open(file_path, 'rb')
    file.seek(start)
    response = StreamingHttpResponse(
        file,
        status=206 if range_header else 200,
        content_type=content_type
    )
    response['Content-Length'] = str(chunk_size)
    response['Accept-Ranges'] = 'bytes'
    if range_header:
        response['Content-Range'] = (
            f'bytes {start}-{end}/{file_size}'
        )
    return response
{
  "title": "{{ replace .File.ContentBaseName "-" " " | title }}",
  "date": "{{ .Date }}",
  "lastmod": "{{ .Date }}",
  "draft": false,
  "type": "post",
  "slug": "{{ .File.ContentBaseName }}",
  "description": "",
  "tags": [],
  "categories": []
}


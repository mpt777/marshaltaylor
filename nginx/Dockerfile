FROM nginxproxy/nginx-proxy

COPY vhost.d/default /etc/nginx/vhost.d/default
# The vhost volume hides the copy above once it exists, so deploy.sh copies
# this one over it, or changes to vhost.d/default never reach the server.
COPY vhost.d/default /etc/nginx/vhost.d.dist/default
COPY custom.conf /etc/nginx/conf.d/custom.conf
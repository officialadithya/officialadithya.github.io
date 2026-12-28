# Use local time for the footer without shifting the dates or URLs of posts.
require 'tzinfo'

Jekyll::Hooks.register :site, :post_read do |site|
  settings = site.config['redesign'] ||= {}
  zone = TZInfo::Timezone.get(settings.fetch('footer_timezone', 'America/Denver'))
  date = zone.to_local(site.time)
  settings['copyright_year'] ||= date.year
  settings['last_updated_date'] ||= date.strftime('%B %d, %Y')
end

-- The builder prefixes this reader with one compact string per local calendar day.
local labels = { "Fajr", "Dhuhr", "Asr", "Maghrib", "Isha" }

local function day(index)
    local row = rows[index]
    if not row then return nil end
    local start, finish, date, sources, events = row:match("^(%d+) (%d+) (%S+) (%S+) (%x+)$")
    local result = { start = tonumber(start), finish = tonumber(finish), date = date, prayers = {} }
    local pos = 1
    local function nextEvent()
        local elapsed = tonumber(events:sub(pos, pos + 4), 16)
        local minutes = tonumber(events:sub(pos + 5, pos + 7), 16)
        pos = pos + 8
        return result.start + elapsed, string.format("%02d:%02d", math.floor(minutes / 60), minutes % 60)
    end
    result.sunriseAt, result.sunrise = nextEvent()
    result.sunriseIqamaAt, result.sunriseIqamaTime = nextEvent()
    for i, label in ipairs(labels) do
        local prayer = { id = label:lower(), label = label }
        prayer.at, prayer.time = nextEvent()
        prayer.iqamaAt, prayer.iqamaTime = nextEvent()
        prayer.iqamaSource = sources:sub(i, i) == "F" and "fallback" or "mawaqit"
        result.prayers[i] = prayer
    end
    return result
end

local cached = { days = {} }
local empty = { days = {} }
local function forTime(now)
    local today = cached.days[1]
    if today and now >= today.start and now < today.finish then return cached end
    local lo, hi = 1, #rows
    while lo <= hi do
        local mid = math.floor((lo + hi) / 2)
        local start, finish = rows[mid]:match("^(%d+) (%d+)")
        if now < tonumber(start) then
            hi = mid - 1
        elseif now >= tonumber(finish) then
            lo = mid + 1
        else
            cached = { days = { day(mid), day(mid + 1) } }
            return cached
        end
    end
    return empty
end

return { forTime = forTime }

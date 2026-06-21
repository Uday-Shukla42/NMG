<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; color: #1f2937;">
    <h2>Card due soon: {{ $card->title }}</h2>
    <p>{{ $card->description }}</p>
    <p><strong>Due:</strong> {{ optional($card->due_date)->format('d M Y') }}</p>
    <p><strong>List:</strong> {{ $card->list->name ?? '—' }}</p>
    @if($card->member)
        <p><strong>Assigned to:</strong> {{ $card->member->name }}</p>
    @endif
    <p style="color:#6b7280; font-size: 12px;">Forge2 Kanban — automated due-date alert.</p>
</body>
</html>

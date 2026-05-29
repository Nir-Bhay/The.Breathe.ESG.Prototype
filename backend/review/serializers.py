from rest_framework import serializers

class ReviewActionSerializer(serializers.Serializer):
    """
    Serializer to receive approval or rejection action requests.
    """
    action = serializers.ChoiceField(choices=["APPROVE", "REJECT"])
    reason = serializers.CharField(max_length=500, required=False, allow_blank=True, default="")

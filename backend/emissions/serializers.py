from rest_framework import serializers
from .models import EmissionRecord, EmissionFactor

class EmissionFactorSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmissionFactor
        fields = [
            "id",
            "category",
            "activity_type",
            "unit",
            "factor_value",
            "source",
            "valid_from",
            "region",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class EmissionRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmissionRecord
        fields = [
            "id",
            "tenant",
            "data_source",
            "raw_data",
            "ghg_scope",
            "activity_type",
            "quantity",
            "unit",
            "original_quantity",
            "original_unit",
            "activity_date",
            "facility_code",
            "emission_factor",
            "co2e_kg",
            "quality_flags",
            "quality_score",
            "review_status",
            "is_locked",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "tenant",
            "data_source",
            "raw_data",
            "emission_factor",
            "co2e_kg",
            "quality_flags",
            "quality_score",
            "review_status",
            "is_locked",
            "created_at",
            "updated_at",
        ]

    def validate_ghg_scope(self, value):
        if value not in [1, 2, 3]:
            raise serializers.ValidationError("GHG Scope must be 1, 2, or 3.")
        return value

    def validate_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("Quantity cannot be negative.")
        return value

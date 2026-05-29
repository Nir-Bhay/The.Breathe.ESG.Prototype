import hashlib
from rest_framework import serializers
from .models import DataSource

class DataSourceSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True, required=True)

    class Meta:
        model = DataSource
        fields = [
            "id",
            "tenant",
            "source_type",
            "file_name",
            "file_hash",
            "status",
            "row_count",
            "error_count",
            "error_message",
            "file",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "tenant",
            "file_name",
            "file_hash",
            "status",
            "row_count",
            "error_count",
            "error_message",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        file_obj = attrs.get("file")
        if file_obj:
            # Read file contents and compute hash
            file_content = file_obj.read()
            file_obj.seek(0)  # Reset pointer
            
            sha256 = hashlib.sha256()
            sha256.update(file_content)
            file_hash = sha256.hexdigest()

            attrs["_file_hash"] = file_hash
            attrs["_file_content"] = file_content.decode("utf-8-sig", errors="ignore")
            attrs["file_name"] = file_obj.name

            # Check if this file has been uploaded before
            request = self.context.get("request")
            if request and request.user and request.user.tenant:
                tenant = request.user.tenant
                if DataSource.objects.filter(tenant=tenant, file_hash=file_hash).exists():
                    raise serializers.ValidationError("This file has already been ingested.")
        return attrs

    def create(self, validated_data):
        file_content = validated_data.pop("_file_content", "")
        file_hash = validated_data.pop("_file_hash", "")
        validated_data.pop("file", None)  # Remove raw file field
        
        validated_data["file_hash"] = file_hash
        
        # Save to DB
        instance = super().create(validated_data)
        
        # Trigger Ingest
        from .services import IngestionService
        IngestionService.ingest(instance, file_content)
        
        return instance

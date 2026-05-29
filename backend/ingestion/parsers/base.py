class BaseParser:
    """
    Abstract base class for breathe_esg file parsers.
    """
    def __init__(self, file_content):
        """
        :param file_content: string content or file-like object of the source file
        """
        self.file_content = file_content

    def parse(self):
        """
        Parses the source data.
        Returns a list of standardized dictionaries representing parsed rows.
        """
        raise NotImplementedError("Subclasses must implement parse()")
